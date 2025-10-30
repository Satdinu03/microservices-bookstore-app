package com.cts.dbms.client;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserServiceResponse {
    private Long id;
    private Long userId;
    private String address;
    private String city;
    private String state;
    private String zip;
    private String landmark;
}