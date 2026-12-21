CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    system_role VARCHAR(20) NOT NULL DEFAULT 'EMPLOYEE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS system_role VARCHAR(20);
UPDATE users SET system_role = 'EMPLOYEE' WHERE system_role IS NULL;
ALTER TABLE users ALTER COLUMN system_role SET DEFAULT 'EMPLOYEE';
ALTER TABLE users ALTER COLUMN system_role SET NOT NULL;

ALTER TABLE users ADD COLUMN IF NOT EXISTS job_role VARCHAR(40);
UPDATE users SET job_role = 'BACKEND_DEVELOPER' WHERE job_role IS NULL;
UPDATE users SET job_role = 'PROJECT_MANAGER' WHERE system_role = 'PROJECT_MANAGER';
ALTER TABLE users ALTER COLUMN job_role SET DEFAULT 'BACKEND_DEVELOPER';
ALTER TABLE users ALTER COLUMN job_role SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'users'::regclass AND conname = 'ck_users_system_role'
    ) THEN
        ALTER TABLE users ADD CONSTRAINT ck_users_system_role
            CHECK (system_role IN ('PROJECT_MANAGER', 'EMPLOYEE'));
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'users'::regclass AND conname = 'ck_users_manager_job_role'
    ) THEN
        ALTER TABLE users ADD CONSTRAINT ck_users_manager_job_role
            CHECK (
                system_role <> 'PROJECT_MANAGER'
                OR job_role = 'PROJECT_MANAGER'
            );
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS projects (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_by BIGINT NOT NULL REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_projects_status CHECK (status IN ('ACTIVE', 'COMPLETED', 'ON_HOLD'))
);

CREATE TABLE IF NOT EXISTS project_members (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(40) NOT NULL,
    joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_project_members_project_user UNIQUE (project_id, user_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_project_members_user ON project_members(user_id);

CREATE TABLE IF NOT EXISTS sprints (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(180) NOT NULL,
    goal TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    CONSTRAINT ck_sprints_dates CHECK (end_date >= start_date)
);

CREATE TABLE IF NOT EXISTS sprint_members (
    id BIGSERIAL PRIMARY KEY,
    sprint_id BIGINT NOT NULL REFERENCES sprints(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(40) NOT NULL,
    CONSTRAINT uq_sprint_members_sprint_user UNIQUE (sprint_id, user_id)
);

CREATE TABLE IF NOT EXISTS tasks (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    sprint_id BIGINT REFERENCES sprints(id) ON DELETE SET NULL,
    assignee_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(300) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'TODO',
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    due_date DATE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_tasks_status CHECK (status IN ('TODO', 'IN_PROGRESS', 'DONE')),
    CONSTRAINT ck_tasks_priority CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH'))
);

CREATE TABLE IF NOT EXISTS comments (
    id BIGSERIAL PRIMARY KEY,
    task_id BIGINT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    comment TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_projects_created_by ON projects(created_by);
CREATE INDEX IF NOT EXISTS idx_project_members_user_id ON project_members(user_id);
CREATE INDEX IF NOT EXISTS idx_sprints_project_id ON sprints(project_id);
CREATE INDEX IF NOT EXISTS idx_sprint_members_user_id ON sprint_members(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_sprint_id ON tasks(sprint_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee_id ON tasks(assignee_id);
CREATE INDEX IF NOT EXISTS idx_comments_task_id ON comments(task_id);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'project_members'::regclass AND conname = 'ck_project_members_role'
    ) THEN
        ALTER TABLE project_members ADD CONSTRAINT ck_project_members_role CHECK (role IN (
            'PROJECT_MANAGER', 'PRODUCT_OWNER', 'SCRUM_MASTER', 'TEAM_LEAD',
            'FRONTEND_DEVELOPER', 'BACKEND_DEVELOPER', 'FULL_STACK_DEVELOPER',
            'QA_ENGINEER', 'UI_UX_DESIGNER', 'DEVOPS_ENGINEER'
        ));
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'sprint_members'::regclass AND conname = 'ck_sprint_members_role'
    ) THEN
        ALTER TABLE sprint_members ADD CONSTRAINT ck_sprint_members_role CHECK (role IN (
            'PRODUCT_OWNER', 'SCRUM_MASTER', 'FRONTEND_DEVELOPER',
            'BACKEND_DEVELOPER', 'FULL_STACK_DEVELOPER', 'QA_ENGINEER',
            'UI_UX_DESIGNER', 'DEVOPS_ENGINEER'
        ));
    END IF;
END $$;

CREATE OR REPLACE FUNCTION validate_task_sprint()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.sprint_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM sprints
        WHERE id = NEW.sprint_id AND project_id = NEW.project_id
    ) THEN
        RAISE EXCEPTION 'Task sprint must belong to the same project';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_task_sprint ON tasks;
CREATE TRIGGER trg_validate_task_sprint
BEFORE INSERT OR UPDATE OF project_id, sprint_id ON tasks
FOR EACH ROW EXECUTE FUNCTION validate_task_sprint();

CREATE OR REPLACE FUNCTION validate_project_assignment()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.assignee_id IS NOT NULL AND NOT EXISTS (
        SELECT 1
        FROM project_members
        WHERE project_id = NEW.project_id AND user_id = NEW.assignee_id
        UNION ALL
        SELECT 1
        FROM projects
        WHERE id = NEW.project_id AND created_by = NEW.assignee_id
        LIMIT 1
    ) THEN
        RAISE EXCEPTION 'Task assignee must be a project member';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_project_assignment ON tasks;
CREATE TRIGGER trg_validate_project_assignment
BEFORE INSERT OR UPDATE OF project_id, assignee_id ON tasks
FOR EACH ROW EXECUTE FUNCTION validate_project_assignment();

CREATE OR REPLACE FUNCTION validate_sprint_membership()
RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM sprints s
        JOIN projects p ON p.id = s.project_id
        WHERE s.id = NEW.sprint_id
          AND (p.created_by = NEW.user_id OR EXISTS (
              SELECT 1 FROM project_members pm
              WHERE pm.project_id = p.id AND pm.user_id = NEW.user_id
          ))
    ) THEN
        RAISE EXCEPTION 'Sprint member must belong to the sprint project';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_sprint_membership ON sprint_members;
CREATE TRIGGER trg_validate_sprint_membership
BEFORE INSERT OR UPDATE OF sprint_id, user_id ON sprint_members
FOR EACH ROW EXECUTE FUNCTION validate_sprint_membership();

CREATE OR REPLACE FUNCTION validate_one_active_project()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.role NOT IN ('PROJECT_MANAGER', 'PRODUCT_OWNER') AND EXISTS (
        SELECT 1
        FROM projects target_project
        JOIN projects active_project
          ON active_project.status = 'ACTIVE'
        JOIN project_members active_membership
          ON active_membership.project_id = active_project.id
        WHERE target_project.id = NEW.project_id
          AND target_project.status = 'ACTIVE'
          AND active_membership.user_id = NEW.user_id
          AND active_membership.id <> COALESCE(NEW.id, -1)
          AND active_membership.role NOT IN ('PROJECT_MANAGER', 'PRODUCT_OWNER')
    ) THEN
        RAISE EXCEPTION 'A developer can belong to only one active project';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_one_active_project_membership ON project_members;
CREATE TRIGGER trg_validate_one_active_project_membership
BEFORE INSERT OR UPDATE OF project_id, user_id, role ON project_members
FOR EACH ROW EXECUTE FUNCTION validate_one_active_project();

CREATE OR REPLACE FUNCTION validate_project_reactivation()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'ACTIVE' AND COALESCE(OLD.status, '') <> 'ACTIVE' AND EXISTS (
        SELECT 1
        FROM project_members candidate
        JOIN project_members other_membership
          ON other_membership.user_id = candidate.user_id
        JOIN projects other_project
          ON other_project.id = other_membership.project_id
         AND other_project.status = 'ACTIVE'
        WHERE candidate.project_id = NEW.id
          AND candidate.role NOT IN ('PROJECT_MANAGER', 'PRODUCT_OWNER')
          AND other_membership.role NOT IN ('PROJECT_MANAGER', 'PRODUCT_OWNER')
          AND other_membership.project_id <> NEW.id
    ) THEN
        RAISE EXCEPTION 'Project activation would violate a developer one-active-project restriction';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_project_reactivation ON projects;
CREATE TRIGGER trg_validate_project_reactivation
BEFORE UPDATE OF status ON projects
FOR EACH ROW EXECUTE FUNCTION validate_project_reactivation();
