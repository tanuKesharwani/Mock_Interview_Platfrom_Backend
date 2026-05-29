package com.platform.mockInterview.pojo;

import java.util.List;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
public class InterviewEvaluationRequest {

	private String resumeId;

	private UUID userId;

	private List<QuestionAnswerDto> answers;
}