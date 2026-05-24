package com.platform.mockInterview.api;

import java.util.Map;

import org.springframework.web.multipart.MultipartFile;

public interface InterviewService {

	Map<String, Object> uploadResume(MultipartFile file, String userId);

}
