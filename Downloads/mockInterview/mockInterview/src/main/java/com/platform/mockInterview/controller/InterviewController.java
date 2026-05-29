package com.platform.mockInterview.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.platform.mockInterview.api.InterviewService;
import com.platform.mockInterview.pojo.InterviewEvaluationRequest;

@RestController
public class InterviewController {

	@Autowired
	InterviewService interviewService;

	@PostMapping("/api/resume/upload")
	public Map<String, Object> uploadResume(@RequestParam("file") MultipartFile file,
			@RequestParam("userId") String userId) {

		return interviewService.uploadResume(file, userId);
	}

	@PostMapping("/api/generate-question/{resumeId}")
	public Map<String, Object> generateQuestion(@PathVariable String resumeId) {
		return interviewService.generateQuestion(resumeId);
	}

	@PostMapping("/api/answer/evaluate")
	public Map<String, Object> evaluateInterview(
	        @RequestBody InterviewEvaluationRequest request) {
	    return interviewService.evaluateInterview(request);
	}
	
}
