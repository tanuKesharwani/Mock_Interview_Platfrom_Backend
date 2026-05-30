package com.platform.mockInterview.service;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;

import com.platform.mockInterview.api.UserService;
import com.platform.mockInterview.crud.UserCrud;
import com.platform.mockInterview.domain.User;
import com.platform.mockInterview.pojo.LoginRequest;
import com.platform.mockInterview.pojo.UserRegistrationRequest;

import lombok.extern.log4j.Log4j2;

@Service
@Log4j2
public class UserServiceImpl implements UserService {

	@Autowired
	UserCrud userCrud;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private JwtUtil jwtUtil;

	@Override
	public java.util.Map<String, Object> registerUser(UserRegistrationRequest request) {
		// TODO Auto-generated method stub
		try {
			log.info("Registering user: {}", request.getUsername());
			User userData = userCrud.findByUsername(request.getUsername());
			if (userData != null) {
				Map<String, Object> response = new HashMap<>();
				response.put("success", false);
				response.put("message", "Username already exists");
				return response;
			}

			User newUser = new User();
			newUser.setUsername(request.getUsername());
			newUser.setPassword(
				    passwordEncoder.encode(request.getPassword())
				);
			newUser.setEmail(request.getEmail());
			userCrud.save(newUser);

			Map<String, Object> response = new HashMap<>();
			response.put("success", true);
			response.put("message", "User registered successfully");
			return response;
		} catch (Exception e) {
			Map<String, Object> response = new HashMap<>();
			response.put("success", false);
			response.put("message", "User registration failed: " + e.getMessage());
			return response;
		}
	}

	@Override
	public Map<String, Object> login(@RequestBody LoginRequest request) {
		try {
			log.info("User login attempt: {}", request.getUsername());
			Map<String, Object> response = new HashMap<>();
			User user = userCrud.findByUsername(request.getUsername());
			if (user == null) {
				response.put("success", false);
				response.put("message", "Invalid username");
				return response;
			}
			if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
				response.put("success", false);
				response.put("message", "Invalid password");
				return response;
			}
			String token = jwtUtil.generateToken(user.getUsername());
			response.put("success", true);
			response.put("token", token);
			return response;
		} catch (Exception e) {
			Map<String, Object> response = new HashMap<>();
			response.put("success", false);
			response.put("message", "Login failed: " + e.getMessage());
			return response;
		}
	}

}
