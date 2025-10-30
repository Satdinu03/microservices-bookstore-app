package com.cts.dbms.client;

import org.springframework.cloud.openfeign.FeignClient;

@FeignClient(name = "address-service", url = "${address.service.url}")
public interface AddressServiceClient {
	// Future: define address endpoints here
}