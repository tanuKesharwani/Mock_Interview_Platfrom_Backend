package com.platform.mockInterview.service;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import org.apache.tika.Tika;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.platform.mockInterview.api.InterviewService;
import com.platform.mockInterview.crud.ResumeCrud;
import com.platform.mockInterview.domain.Resume;

import lombok.extern.log4j.Log4j2;
import tools.jackson.databind.ObjectMapper;

@Service
@Log4j2
public class InterviewServiceImpl implements InterviewService {

	@Autowired
	private ResumeCrud resumeCrud;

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
			System.out.println(file.getOriginalFilename());
			System.out.println(file.getContentType());
			System.out.println(file.getSize());
			System.out.println("the content is "+extractedText);
			// Convert extracted text into JSON
			Map<String, Object> extractedData = extractResumeData(extractedText);

			// Convert map -> JSON string
			String jsonContent = objectMapper.writeValueAsString(extractedData);

			// Check existing resume
			Resume existingResume = resumeCrud.findByUserId(userId);

			if (existingResume != null) {

				existingResume.setContent(jsonContent);
				existingResume.setUpdatedAt(new Date());

				resumeCrud.save(existingResume);

				response.put("message", "Resume updated successfully");

			} else {

				Resume resume = Resume.builder()
						.userId(userId)
						.content(jsonContent)
						.createdAt(new Date())
						.updatedAt(new Date())
						.build();

				resumeCrud.save(resume);

				response.put("message", "Resume uploaded successfully");
			}

			response.put("success", true);
			response.put("data", extractedData);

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
}