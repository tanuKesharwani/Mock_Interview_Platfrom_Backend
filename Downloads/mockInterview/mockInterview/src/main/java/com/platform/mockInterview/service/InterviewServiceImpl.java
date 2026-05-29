package com.platform.mockInterview.service;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.apache.tika.Tika;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.platform.mockInterview.api.AiProviderService;
import com.platform.mockInterview.api.InterviewService;
import com.platform.mockInterview.crud.QuestionCrud;
import com.platform.mockInterview.crud.ResumeCrud;
import com.platform.mockInterview.crud.SessionCrud;
import com.platform.mockInterview.domain.Question;
import com.platform.mockInterview.domain.Resume;
import com.platform.mockInterview.domain.Session;
import com.platform.mockInterview.pojo.InterviewEvaluationRequest;

import lombok.extern.log4j.Log4j2;

@Service
@Log4j2
public class InterviewServiceImpl implements InterviewService {

	@Autowired
	private ResumeCrud resumeCrud;

	@Autowired
	private QuestionCrud questionCrud;
	
	@Autowired
	private SessionCrud sessionCrud;
	
	@Autowired
	private AiProviderService aiProviderService;

	private final ObjectMapper objectMapper = new ObjectMapper();

	@Override
	public Map<String, Object> uploadResume(MultipartFile file, String userId) {
		Map<String, Object> response = new HashMap<>();
		try {
			// Validate file
			if (file == null || file.isEmpty()) {
				response.put("success", false);
				response.put("message", "File is empty");
				return response;
			}
			// Extract text from PDF/DOCX
			String extractedText = extractTextFromFile(file);
			Map<String, Object> extractedData = extractResumeData(extractedText);

			// Convert map -> JSON string
			String jsonContent = objectMapper.writeValueAsString(extractedData);

			// Check existing resume
			Resume existingResume = resumeCrud.findByUserId(UUID.fromString(userId));

			if (existingResume != null) {

				existingResume.setContent(jsonContent);
				existingResume.setUpdatedAt(new Date());

				resumeCrud.save(existingResume);

				response.put("message", "Resume updated successfully");

			} else {
				Resume resume = Resume.builder().userId(UUID.fromString(userId))
						.content(jsonContent).createdAt(new Date())
						.updatedAt(new Date()).build();

				resumeCrud.save(resume);

				response.put("message", "Resume uploaded successfully");
			}

			response.put("success", true);
//			response.put("data", extractedData);

		} catch (Exception e) {

			log.error("Exception while uploading resume", e);

			response.put("success", false);
			response.put("message", e.getMessage());
		}

		return response;
	}

	/**
	 * Extract text from PDF/DOCX
	 */
//	private String extractTextFromFile(MultipartFile file) throws Exception {
//		String fileName = file.getOriginalFilename();
//		if (fileName == null) {
//			throw new RuntimeException("Invalid file name");
//		}
//		// PDF
//		if (fileName.toLowerCase().endsWith(".pdf")) {
//			Tika tika = new Tika();
//			return tika.parseToString(file.getInputStream());
//		}
//
//		// DOCX
//		else if (fileName.toLowerCase().endsWith(".docx")) {
//			InputStream inputStream = file.getInputStream();
//			XWPFDocument document = new XWPFDocument(inputStream);
//			StringBuilder text = new StringBuilder();
//			document.getParagraphs()
//					.forEach(p -> text.append(p.getText()).append("\n"));
//			document.close();
//			return text.toString();
//		}
//		else {
//			throw new RuntimeException("Only PDF and DOCX files are supported");
//		}
	private String extractTextFromFile(MultipartFile file) throws Exception {

		Tika tika = new Tika();

		String text = tika.parseToString(file.getInputStream());

		System.out.println("Extracted Text Length : " + text.length());

		return text;
	}

	/**
	 * Convert extracted text into JSON structure
	 */
	private Map<String, Object> extractResumeData(String text) {
		Map<String, Object> data = new HashMap<>();
		data.put("content", text);
		return data;
	}

//	@Override
//	public Map<String, Object> generateQuestion(String resumeId) {
//
//		Map<String, Object> response = new HashMap<>();
//
//		try {
//
//			Optional<Resume> optionalResume = resumeCrud.findById(UUID.fromString(resumeId));
//
//			if (optionalResume.isEmpty()) {
//
//				response.put("success", false);
//				response.put("message", "Resume not found");
//
//				return response;
//			}
//
//			Resume resume = optionalResume.get();
//
//			String resumeContent = resume.getContent();
//
//			// Prompt
//			String prompt = """
//					You are a senior technical interviewer.
//					Based on the following resume content,
//					generate one realistic Java/Spring Boot interview question.
//					Resume:
//					""" + resumeContent;
//
//			// Gemini Request Body
//			Map<String, Object> requestBody = new HashMap<>();
//
//			requestBody.put("model", "llama-3.3-70b-versatile");
//
//			List<Map<String, String>> messages = new ArrayList<>();
//
//			Map<String, String> userMessage = new HashMap<>();
//			userMessage.put("role", "user");
//			userMessage.put("content", prompt);
//
//			messages.add(userMessage);
//
//			requestBody.put("messages", messages);
//
//			HttpHeaders headers = new HttpHeaders();
//
//			headers.setBearerAuth(geminiApiKey);
//			headers.setContentType(MediaType.APPLICATION_JSON);
//
//			HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
//
//			String url = ""
//					+ geminiApiKey;
//
//			ResponseEntity<String> apiResponse = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);
//
//			JsonNode rootNode = objectMapper.readTree(apiResponse.getBody());
//			String question = rootNode
//			        .get("choices")
//			        .get(0)
//			        .get("message")
//			        .get("content")
//			        .asText();
//			response.put("success", true);
//			response.put("question", question);
//			System.out.println("Generated Question: " + question);
//		} catch (Exception e) {
//
//			log.error("Exception while generating question", e);
//
//			response.put("success", false);
//			response.put("message", e.getMessage());
//		}
//
//		return response;
//	}
	@Override
	public Map<String, Object> generateQuestion(String resumeId) {

		Map<String, Object> response = new HashMap<>();

		try {

			Optional<Resume> optionalResume =
					resumeCrud.findById(UUID.fromString(resumeId));

			if (optionalResume.isEmpty()) {

				response.put("success", false);
				response.put("message", "Resume not found");

				return response;
			}

			Resume resume = optionalResume.get();

			String resumeContent = resume.getContent();

//			// AI Prompt
//			String prompt = """
//					You are a senior technical interviewer.
//
//					Based on the following resume,
//					generate 5 realistic Java/Spring Boot interview questions.
//
//					Return STRICT JSON ONLY.
//
//					Format:
//					{
//					  "questions": [
//					    {
//					      "question": "question text"
//					    }
//					  ]
//					}
//
//					Resume:
//					""" + resumeContent;
//
//			// Request Body
//			Map<String, Object> requestBody = new HashMap<>();
//
//			requestBody.put("model", "llama-3.3-70b-versatile");
//
//			List<Map<String, String>> messages = new ArrayList<>();
//
//			Map<String, String> userMessage = new HashMap<>();
//
//			userMessage.put("role", "user");
//			userMessage.put("content", prompt);
//
//			messages.add(userMessage);
//
//			requestBody.put("messages", messages);
//
//			HttpHeaders headers = new HttpHeaders();
//
//			headers.setBearerAuth(geminiApiKey);
//			headers.setContentType(MediaType.APPLICATION_JSON);
//
//			HttpEntity<Map<String, Object>> entity =
//					new HttpEntity<>(requestBody, headers);
//
//			String url = "https://api.groq.com/openai/v1/chat/completions";
//
//			ResponseEntity<String> apiResponse =
//					restTemplate.exchange(
//							url,
//							HttpMethod.POST,
//							entity,
//							String.class);
//
//			// Parse Response
//			JsonNode rootNode =
//					objectMapper.readTree(apiResponse.getBody());
//
//			String aiResponse = rootNode
//			        .get("choices")
//			        .get(0)
//			        .get("message")
//			        .get("content")
//			        .asText();
//
//			System.out.println("RAW AI RESPONSE : " + aiResponse);
//
//			// Remove markdown if AI sends ```json
//			aiResponse = aiResponse
//			        .replace("```json", "")
//			        .replace("```", "")
//			        .trim();

			// Convert String -> JsonNode for response
			String prompt = """
					You are a senior technical interviewer.

					Based on the following resume,
					generate 5 realistic Java/Spring Boot interview questions.

					Return STRICT JSON ONLY.

					Format:
					{
					  "questions": [
					    {
					      "question": "question text"
					    }
					  ]
					}

					Resume:
					""" + resumeContent;

			String aiResponse = aiProviderService.generateQuestions(prompt);
			
//			JsonNode questionsNode =
//			        objectMapper.readTree(aiResponse);

			// Save COMPLETE JSON into DB
			Question question = Question.builder()
			        .resumeId(UUID.fromString(resumeId))
			        .questionText(aiResponse)
			        .createdAt(new Date())
			        .build();

			questionCrud.save(question);

			response.put("success", true);
			response.put("questionId", question.getId());
			response.put(
				    "questions",
				    objectMapper.readValue(aiResponse, Object.class)
				);
		} catch (Exception e) {

			log.error("Exception while generating question", e);

			response.put("success", false);
			response.put("message", e.getMessage());
		}

		return response;
	}
	
	@Override
	public Map<String, Object> evaluateInterview(InterviewEvaluationRequest request) {
		Map<String, Object> response = new HashMap<>();
		try {
			String answersJson = objectMapper.writeValueAsString(request.getAnswers());
			String prompt = """
					You are a senior technical interviewer.

					Evaluate the following interview answers.

					Return STRICT JSON ONLY.

					Required JSON format:

					{
					  "overallPercentage": 0,
					  "overallFeedback": "",
					  "evaluations": [
					    {
					      "question": "",
					      "answer": "",
					      "score": 0,
					      "correctness": "",
					      "improvementArea": "",
					      "feedback": ""
					    }
					  ]
					}

					Interview Answers:
					""" + answersJson;
			String aiResponse = aiProviderService.generateQuestions(prompt);
			Object evaluationJson = objectMapper.readValue(aiResponse, Object.class);		
			Session sessionData = Session.builder()
					.userId(request.getUserId())
					.interviewQuestionsAnswer(answersJson)
					.resumeId(UUID.fromString(request.getResumeId()))
					.evaluationResult(aiResponse)
					.createdAt(new Date()).build();		
			sessionCrud.save(sessionData);
			response.put("success", true);
			response.put("data", evaluationJson);

		} catch (Exception e) {
			log.error("Error evaluating interview", e);
			response.put("success", false);
			response.put("message", e.getMessage());
		}

		return response;
	}
	
}