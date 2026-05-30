package com.platform.mockInterview.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.platform.mockInterview.api.UserService;
import com.platform.mockInterview.pojo.LoginRequest;
import com.platform.mockInterview.pojo.UserRegistrationRequest;

@RestController
public class UserController {

	@Autowired
	UserService userService;

	@PostMapping("/api/user/register")
	public Map<String, Object> registerUser(@RequestBody UserRegistrationRequest request) {
		return userService.registerUser(request);
	}

	@PostMapping("/api/auth/login")
	public Map<String, Object> login(@RequestBody LoginRequest request) {
		return userService.login(request);
	}

}
