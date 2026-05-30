package com.banking.account.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

/**
 * Dummy UserDetailsService - authentication is handled entirely by JWT.
 * This bean is required by Spring Security but not used for actual authentication.
 */
@Configuration
public class UserDetailsServiceConfig {

    @Bean
    public UserDetailsService userDetailsService() {
        return username -> {
            // JWT filter handles authentication; this is just a pass-through.
            // If this is called, it means JWT validation already passed.
            return User.builder()
                    .username(username)
                    .password("") // no password needed - JWT-based auth
                    .roles("USER")
                    .build();
        };
    }
}
