package com.platform.mockInterview.api;

import java.util.Map;

import org.springframework.web.multipart.MultipartFile;

import com.platform.mockInterview.pojo.InterviewEvaluationRequest;

public interface InterviewService {

	Map<String, Object> uploadResume(MultipartFile file, String userId);

	Map<String, Object> generateQuestion(String resumeId);

	Map<String, Object> evaluateInterview(InterviewEvaluationRequest request);
	
}
