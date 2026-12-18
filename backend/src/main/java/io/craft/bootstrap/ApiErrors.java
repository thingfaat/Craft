package io.craft.bootstrap;

import io.craft.orchestration.CommandJournal;
import io.craft.shared.ApiResponse;
import io.craft.shared.AuditUnavailable;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.slf4j.MDC;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import tools.jackson.databind.ObjectMapper;

@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {
    private final ObjectMapper json;

    ApiErrors(ObjectMapper json) {
        this.json = json;
    }

    private static ApiResponse<Void> error(String code, String message, String retry) {
        return new ApiResponse<>(code, message, null, MDC.get("traceId"), retry);
    }

    private static ApiResponse<Void> body(int status) {
        return switch (status) {
            case 401 -> error("COMMON_UNAUTHENTICATED", "请重新认证", "REQUEST_AUTHORIZATION");
            case 403 -> error("ACCESS_ACTION_DENIED", "当前操作未获授权", "REQUEST_AUTHORIZATION");
            case 404 -> error("COMMON_RESOURCE_NOT_FOUND", "资源不存在", "DO_NOT_RETRY");
            case 409 -> error("COMMON_STATE_CONFLICT", "当前状态冲突", "REFRESH_AND_REVALIDATE");
            case 429 -> error("COMMON_RATE_LIMITED", "请求过于频繁", "RETRY_SAME_INTENT");
            case 503 -> error("COMMON_SERVICE_UNAVAILABLE", "必要服务不可用", "RECONCILE_FIRST");
            default ->
                    status >= 500
                            ? error("COMMON_INTERNAL_ERROR", "内部处理异常", "RECONCILE_FIRST")
                            : error("COMMON_INVALID_REQUEST", "请求格式或参数无效", "FIX_INPUT");
        };
    }

    void write(HttpServletResponse response, int status) throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        json.writeValue(response.getOutputStream(), body(status));
    }

    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception ex,
            Object ignored,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request) {
        return super.handleExceptionInternal(ex, body(status.value()), headers, status, request);
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ApiResponse<Void>> unexpected(Exception exception) {
        if (exception instanceof CommandJournal.Conflict) {
            return ResponseEntity.status(409)
                    .body(error("COMMON_IDEMPOTENCY_CONFLICT", "命令标识已用于其他请求", "DO_NOT_RETRY"));
        }
        int status =
                switch (exception) {
                    case AuthenticationException ignored -> 401;
                    case AccessDeniedException ignored -> 403;
                    case AuditUnavailable ignored -> 503;
                    default -> 500;
                };
        return ResponseEntity.status(status).body(body(status));
    }
}
