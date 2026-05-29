package com.platform.mockInterview.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.platform.mockInterview.api.AiProviderService;

import lombok.extern.log4j.Log4j2;

@Service
@Log4j2
public class GroqProviderService implements AiProviderService {

	private final RestTemplate restTemplate = new RestTemplate();

	private final ObjectMapper objectMapper = new ObjectMapper();

	@Value("${gemini.api.key}")
	private String geminiApiKey;

	@Override
	public String generateQuestions(String prompt) {
		log.info("Generating questions using Groq for prompt: {}", prompt);
		// Groq specific implementation
		// AI Prompt

		// Request Body
		try {
			Map<String, Object> requestBody = new HashMap<>();

			requestBody.put("model", "llama-3.3-70b-versatile");

			List<Map<String, String>> messages = new ArrayList<>();

			Map<String, String> userMessage = new HashMap<>();

			userMessage.put("role", "user");
			userMessage.put("content", prompt);

			messages.add(userMessage);

			requestBody.put("messages", messages);

			HttpHeaders headers = new HttpHeaders();

			headers.setBearerAuth(geminiApiKey);
			headers.setContentType(MediaType.APPLICATION_JSON);

			HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

			String url = "https://api.groq.com/openai/v1/chat/completions";

			ResponseEntity<String> apiResponse = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

			// Parse Response
			JsonNode rootNode = objectMapper.readTree(apiResponse.getBody());

			String aiResponse = rootNode.get("choices").get(0).get("message").get("content").asText();

			System.out.println("RAW AI RESPONSE : " + aiResponse);

			// Remove markdown if AI sends ```json
			aiResponse = aiResponse.replace("```json", "").replace("```", "").trim();
			log.info("Generated AI Response: {}", aiResponse);
			return aiResponse;
		} catch (Exception e) {
			e.printStackTrace();
			return "Error generating questions: " + e.getMessage();
		}
	}
}