package com.platform.mockInterview.crud;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.platform.mockInterview.domain.User;

public interface UserCrud extends JpaRepository<User, UUID> {

	User findByUsername(String username);

}
