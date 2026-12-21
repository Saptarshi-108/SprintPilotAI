package com.sprintpilot.sprintpilot.ai;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import static org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE;

@Service
public class AiService {
    private final ObjectProvider<ChatClient.Builder> chatClientBuilder;
    private final String apiKey;

    public AiService(ObjectProvider<ChatClient.Builder> chatClientBuilder,
                     @Value("${spring.ai.openai.api-key:${OPENAI_API_KEY:}}") String apiKey) {
        this.chatClientBuilder = chatClientBuilder;
        this.apiKey = apiKey;
    }

    public AiDtos.TaskBreakdown taskBreakdown(AiDtos.TaskBreakdownRequest request) {
        String title = request.title().trim();
        if (!apiKey.isBlank()) {
            try {
                AiDtos.TaskBreakdown modelResponse = chatClientBuilder.getObject().build().prompt()
                        .system("You are an agile planning assistant. Return strictly valid JSON only.")
                        .user("Generate tasks breakdown for " + title + ". " +
                                "Generate all possible subtasks, complexity of the whole project, " +
                                "complexity of the individual tasks, approximate total time required for the project, " +
                                "and estimated completion date assuming one developer works eight hours per day. " +
                                "Use this exact JSON shape: " +
                                "{\"description\":\"...\",\"complexity\":\"LOW|MEDIUM|HIGH\",\"totalEstimatedTime\":\"...\","
                                + "\"estimatedCompletionDate\":\"YYYY-MM-DD\","
                                + "\"subtasks\":[\"...\"],\"acceptanceCriteria\":[\"...\"],"
                                + "\"taskItems\":[{\"task\":\"...\",\"complexity\":\"LOW|MEDIUM|HIGH\","
                                + "\"estimatedTime\":\"...\",\"acceptanceCriteria\":\"...\"}]}")
                        .call()
                        .entity(AiDtos.TaskBreakdown.class);
                AiDtos.TaskBreakdown normalized = normalizeTaskBreakdown(modelResponse, title);
                if (!normalized.taskItems().isEmpty()) {
                    return normalized;
                }
            } catch (RuntimeException ignored) {
            }
        }
        return fallbackTaskBreakdown(title);
    }

    private AiDtos.TaskBreakdown fallbackTaskBreakdown(String title) {
        String complexity = estimateComplexity(title);
        String description = "Implement " + stripLeadingVerb(title) + ". Design the required behavior, " +
                "apply appropriate validation and security controls, integrate it with the existing application, " +
                "and document the implementation.";
        List<String> subtasks = List.of(
                "Define the input, output, and validation rules for " + title,
                "Implement the backend and data-access behavior",
                "Integrate the frontend workflow and error states",
                "Add focused automated tests for success and failure cases",
                "Review security, accessibility, and edge cases"
        );
        List<String> acceptanceCriteria = List.of(
                "The requested behavior is available through the application",
                "Invalid input is rejected with a clear user-facing message",
                "Automated tests cover the main path and important edge cases",
                "No sensitive data is exposed and project permissions are enforced"
        );
        List<AiDtos.TaskItem> taskItems = new ArrayList<>();
        for (int index = 0; index < subtasks.size(); index++) {
            String subtask = subtasks.get(index);
            String taskComplexity = estimateSubtaskComplexity(subtask);
            taskItems.add(new AiDtos.TaskItem(
                    subtask,
                    taskComplexity,
                    estimateTimeWithBuffer(taskComplexity),
                    acceptanceCriteria.get(Math.min(index, acceptanceCriteria.size() - 1))
            ));
        }
        String totalEstimatedTime = estimateTotalProjectTime(taskItems);
        String estimatedCompletionDate = estimateCompletionDate(taskItems);
        return new AiDtos.TaskBreakdown(description, subtasks, acceptanceCriteria, complexity, taskItems,
                totalEstimatedTime, estimatedCompletionDate);
    }

    private AiDtos.TaskBreakdown normalizeTaskBreakdown(AiDtos.TaskBreakdown response, String title) {
        if (response == null) {
            return fallbackTaskBreakdown(title);
        }
        String description = isBlank(response.description()) ? fallbackTaskBreakdown(title).description() : response.description().trim();
        String projectComplexity = normalizeComplexity(response.complexity());
        List<String> subtasks = response.subtasks() == null
                ? List.of()
                : response.subtasks().stream()
                .filter(Objects::nonNull).map(String::trim).filter(value -> !value.isBlank()).distinct().toList();
        List<String> acceptanceCriteria = response.acceptanceCriteria() == null
                ? List.of()
                : response.acceptanceCriteria().stream()
                .filter(Objects::nonNull).map(String::trim).filter(value -> !value.isBlank()).distinct().toList();
        List<AiDtos.TaskItem> providedItems = response.taskItems() == null
                ? List.of()
                : response.taskItems().stream()
                .filter(Objects::nonNull)
                .map(item -> new AiDtos.TaskItem(
                        isBlank(item.task()) ? "Not applicable" : item.task().trim(),
                        normalizeComplexity(item.complexity()),
                        isBlank(item.estimatedTime()) ? "Not applicable" : item.estimatedTime().trim(),
                        isBlank(item.acceptanceCriteria()) ? "Not applicable" : item.acceptanceCriteria().trim()
                ))
                .toList();
        List<AiDtos.TaskItem> normalizedItems;
        if (!providedItems.isEmpty()) {
            normalizedItems = providedItems;
        } else {
            normalizedItems = new ArrayList<>();
            for (int index = 0; index < subtasks.size(); index++) {
                String subtask = subtasks.get(index);
                String taskComplexity = estimateSubtaskComplexity(subtask);
                normalizedItems.add(new AiDtos.TaskItem(
                        subtask,
                        taskComplexity,
                        estimateTimeWithBuffer(taskComplexity),
                        acceptanceCriteria.isEmpty() ? "Not applicable" : acceptanceCriteria.get(Math.min(index, acceptanceCriteria.size() - 1))
                ));
            }
        }
        String totalEstimatedTime = isBlank(response.totalEstimatedTime())
                ? estimateTotalProjectTime(normalizedItems)
                : response.totalEstimatedTime().trim();
        String estimatedCompletionDate = isBlank(response.estimatedCompletionDate())
                ? estimateCompletionDate(normalizedItems)
                : response.estimatedCompletionDate().trim();
        return new AiDtos.TaskBreakdown(description, subtasks, acceptanceCriteria, projectComplexity,
                normalizedItems, totalEstimatedTime, estimatedCompletionDate);
    }

    public AiDtos.ProjectBreakdown projectBreakdown(AiDtos.ProjectBreakdownRequest request) {
        if (!apiKey.isBlank()) {
            try {
                AiDtos.ProjectBreakdown modelResponse = chatClientBuilder.getObject().build().prompt()
                        .system("You are an agile planning assistant. Produce editable task suggestions. " +
                                "Never assign tasks or create sprints; all suggestions start unassigned. " +
                                "Return concise JSON with tasks containing title, description, priority, complexity, acceptanceCriteria, subtasks.")
                        .user("Project: " + request.name() + "\nDescription: " + request.description())
                        .call()
                        .entity(AiDtos.ProjectBreakdown.class);
                List<AiDtos.SuggestedTask> validated = validateSuggestedTasks(modelResponse == null ? null : modelResponse.tasks());
                if (!validated.isEmpty()) {
                    return new AiDtos.ProjectBreakdown(validated, "MODEL");
                }
            } catch (RuntimeException ignored) {
            }
        }
        return fallbackProjectBreakdown(request);
    }

    private AiDtos.ProjectBreakdown fallbackProjectBreakdown(AiDtos.ProjectBreakdownRequest request) {
        String project = request.name().trim();
        String description = request.description().trim();
        List<AiDtos.SuggestedTask> tasks = new ArrayList<>();
        tasks.add(suggest("Define " + project + " architecture and data model",
                "Convert the project brief into service boundaries, database entities, API contracts, and technical decisions. Brief: " + description,
                "HIGH", "MEDIUM"));
        tasks.add(suggest("Implement user registration and login",
                "Build secure registration and authentication for " + project + ", including BCrypt passwords and JWT sessions.",
                "HIGH", "MEDIUM"));
        tasks.add(suggest("Implement core domain APIs",
                "Create validated CRUD APIs for the primary domain workflows described in: " + description,
                "HIGH", "HIGH"));
        tasks.add(suggest("Build primary user interface",
                "Implement the responsive pages and forms required to use the main " + project + " workflows.",
                "HIGH", "HIGH"));
        tasks.add(suggest("Add authorization and input validation",
                "Enforce resource ownership, role permissions, validation, and consistent API error responses.",
                "HIGH", "MEDIUM"));
        tasks.add(suggest("Add automated tests and quality checks",
                "Cover service rules, API endpoints, key UI workflows, and database constraints for " + project + ".",
                "MEDIUM", "MEDIUM"));
        tasks.add(suggest("Configure deployment and observability",
                "Prepare environment configuration, database migrations, health checks, and actionable logs.",
                "MEDIUM", "MEDIUM"));
        return new AiDtos.ProjectBreakdown(tasks, "FALLBACK");
    }

    private AiDtos.SuggestedTask suggest(String title, String description, String priority, String complexity) {
        return new AiDtos.SuggestedTask(title, description, priority, List.of(
                "Implementation is complete and reviewed",
                "Expected validation and error cases are handled",
                "Relevant automated tests pass"
        ), List.of(
                "Design and finalize implementation details",
                "Implement backend and frontend changes",
                "Validate with focused tests and edge-case checks"
        ), complexity);
    }

    public List<AiDtos.SuggestedTask> validateSuggestedTasks(List<AiDtos.SuggestedTask> tasks) {
        if (tasks == null) {
            return List.of();
        }
        List<AiDtos.SuggestedTask> result = new ArrayList<>();
        for (AiDtos.SuggestedTask task : tasks) {
            if (task == null
                    || isBlank(task.title())
                    || isBlank(task.description())
                    || isBlank(task.priority())
                    || isBlank(task.complexity())
                    || task.acceptanceCriteria() == null || task.acceptanceCriteria().isEmpty()
                    || task.subtasks() == null || task.subtasks().isEmpty()) {
                continue;
            }
            String priority = task.priority().trim().toUpperCase(Locale.ROOT);
            String complexity = task.complexity().trim().toUpperCase(Locale.ROOT);
            if (!List.of("LOW", "MEDIUM", "HIGH").contains(priority)
                    || !List.of("LOW", "MEDIUM", "HIGH").contains(complexity)) {
                continue;
            }
            List<String> acceptanceCriteria = task.acceptanceCriteria().stream()
                    .filter(Objects::nonNull).map(String::trim).filter(value -> !value.isBlank()).distinct().toList();
            List<String> subtasks = task.subtasks().stream()
                    .filter(Objects::nonNull).map(String::trim).filter(value -> !value.isBlank()).distinct().toList();
            if (acceptanceCriteria.isEmpty() || subtasks.isEmpty()) {
                continue;
            }
            result.add(new AiDtos.SuggestedTask(
                    task.title().trim(),
                    task.description().trim(),
                    priority,
                    acceptanceCriteria,
                    subtasks,
                    complexity
            ));
        }
        return result.stream().limit(20).toList();
    }

    public void requireValidSuggestions(List<AiDtos.SuggestedTask> tasks) {
        if (tasks == null || tasks.isEmpty()) {
            throw new ResponseStatusException(SERVICE_UNAVAILABLE, "AI generated no valid task suggestions");
        }
    }

    private String stripLeadingVerb(String title) {
        return title.replaceFirst("(?i)^(implement|create|build|add|develop)\\s+", "");
    }

    private String estimateComplexity(String title) {
        String text = title.toLowerCase(Locale.ROOT);
        if (text.contains("integration") || text.contains("payment") || text.contains("security")
                || text.contains("authentication") || text.contains("system")) {
            return "HIGH";
        }
        return text.contains("dashboard") || text.contains("report") || text.contains("management")
                ? "MEDIUM" : "LOW";
    }

    private String estimateSubtaskComplexity(String subtask) {
        String text = subtask.toLowerCase(Locale.ROOT);
        if (text.contains("security") || text.contains("authentication") || text.contains("architecture")) {
            return "HIGH";
        }
        if (text.contains("integration") || text.contains("frontend") || text.contains("backend")
                || text.contains("data-access") || text.contains("validation")) {
            return "MEDIUM";
        }
        return "LOW";
    }

    private String estimateTimeWithBuffer(String complexity) {
        String normalized = normalizeComplexity(complexity);
        if ("HIGH".equals(normalized)) {
            return "16h + 4h buffer (20h)";
        }
        if ("MEDIUM".equals(normalized)) {
            return "8h + 2h buffer (10h)";
        }
        return "4h + 1h buffer (5h)";
    }

    private String estimateTotalProjectTime(List<AiDtos.TaskItem> items) {
        if (items == null || items.isEmpty()) {
            return "Not applicable";
        }
        int baseHours = 0;
        int bufferHours = 0;
        for (AiDtos.TaskItem item : items) {
            String complexity = normalizeComplexity(item.complexity());
            if ("HIGH".equals(complexity)) {
                baseHours += 16;
                bufferHours += 4;
            } else if ("MEDIUM".equals(complexity)) {
                baseHours += 8;
                bufferHours += 2;
            } else {
                baseHours += 4;
                bufferHours += 1;
            }
        }
        return baseHours + "h + " + bufferHours + "h buffer (" + (baseHours + bufferHours) + "h)";
    }

    private String estimateCompletionDate(List<AiDtos.TaskItem> items) {
        if (items == null || items.isEmpty()) {
            return "Not applicable";
        }
        int totalHours = 0;
        for (AiDtos.TaskItem item : items) {
            String complexity = normalizeComplexity(item.complexity());
            totalHours += switch (complexity) {
                case "HIGH" -> 20;
                case "LOW" -> 5;
                default -> 10;
            };
        }
        int workingDays = Math.max(1, (int) Math.ceil(totalHours / 8.0));
        return LocalDate.now().plusDays(workingDays).format(DateTimeFormatter.ISO_LOCAL_DATE)
                + " (" + workingDays + " working days)";
    }

    private String normalizeComplexity(String value) {
        if (isBlank(value)) {
            return "MEDIUM";
        }
        String normalized = value.trim().toUpperCase(Locale.ROOT);
        return List.of("LOW", "MEDIUM", "HIGH").contains(normalized) ? normalized : "MEDIUM";
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isBlank();
    }
}
