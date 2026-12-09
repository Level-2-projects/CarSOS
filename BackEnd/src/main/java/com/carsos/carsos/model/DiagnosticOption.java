package com.carsos.carsos.model;

import jakarta.persistence.*;

@Entity
@Table(name = "diagnostic_options")
public class DiagnosticOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "diagnostic_option_id")
    private Integer diagnosticOptionId;

    @Column(name = "option_name")
    private String optionName;

    private String description;

    public Integer getDiagnosticOptionId() { return diagnosticOptionId; }
    public void setDiagnosticOptionId(Integer diagnosticOptionId) { this.diagnosticOptionId = diagnosticOptionId; }

    public String getOptionName() { return optionName; }
    public void setOptionName(String optionName) { this.optionName = optionName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}