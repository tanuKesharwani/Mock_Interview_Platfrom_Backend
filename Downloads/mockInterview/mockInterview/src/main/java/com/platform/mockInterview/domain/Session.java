package com.platform.mockInterview.domain;

import java.util.Date;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "session")
public class Session {

	@Id
	@GeneratedValue(strategy = GenerationType.AUTO)
	@Column(name = "id")
	private UUID id;

	@Column(name = "user_id", nullable = false)
	private UUID userId;

	@Column(name = "resume_id", nullable = false)
	private UUID resumeId;
	
	@Column(name = "interview_questions_answer", columnDefinition = "TEXT")
	private String interviewQuestionsAnswer;

	@Column(name = "evaluation_result", columnDefinition = "TEXT")
	private String evaluationResult;

	@Column(name = "created_at")
	private Date createdAt;

}
