package com.platform.mockInterview.api;

import java.util.Map;

import com.platform.mockInterview.pojo.LoginRequest;
import com.platform.mockInterview.pojo.UserRegistrationRequest;

public interface UserService {

	Map<String, Object> registerUser(UserRegistrationRequest request);

	Map<String, Object> login(LoginRequest request);

}
