package com.platform.mockInterview.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.platform.mockInterview.api.InterviewService;

@RestController
public class InterviewController {


	@Autowired
	InterviewService interviewService;
	
	@PostMapping("/api/resume/upload")
    public Map<String, Object> uploadResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam("userId") String userId) {

        return interviewService.uploadResume(file, userId);
    }

	
}
