package com.runtrack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LocationRequest(
        @NotBlank(message = "Informe o nome do local")
        @Size(max = 80, message = "O nome do local aceita até 80 caracteres")
        String name) {
}
