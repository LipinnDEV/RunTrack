package com.runtrack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserUpdateRequest(
        @NotBlank(message = "Informe seu nome")
        @Size(max = 100, message = "O nome aceita até 100 caracteres")
        String name) {
}
