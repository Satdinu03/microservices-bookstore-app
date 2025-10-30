package com.cts.dbms.config;

import com.cts.dbms.service.UserManagementService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	public DaoAuthenticationProvider authProvider(UserManagementService uds, PasswordEncoder encoder) {
		DaoAuthenticationProvider p = new DaoAuthenticationProvider();
		p.setUserDetailsService(uds);
		p.setPasswordEncoder(encoder);
		return p;
	}

	@Bean
	public SecurityFilterChain filterChain(HttpSecurity http, DaoAuthenticationProvider provider) throws Exception {
		http.authenticationProvider(provider);

		http.csrf(csrf -> csrf.disable());
		http.cors(cors -> cors.disable());
		http.sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED));

		http.authorizeHttpRequests(auth -> auth
			// Swagger
			.requestMatchers("/v3/api-docs/**", "/swagger-ui.html", "/swagger-ui/**").permitAll()
			// CORS preflight
			.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
			// Public signup + login + forgot password
			.requestMatchers("/api/user/signup", "/api/admin/signup", "/api/user/login", "/api/admin/login", "/api/forgot-password").permitAll()
			// Admin-only
			.requestMatchers("/api/admin/**").hasAuthority("ADMIN")
			.requestMatchers("/api/user/all").hasAuthority("ADMIN")
			// Others require authentication
			.anyRequest().authenticated()
		);

		http.formLogin(form -> form.disable());
		http.httpBasic(basic -> basic.disable());

		return http.build();
	}


}