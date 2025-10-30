package com.cts;

import jakarta.persistence.*;

@Entity
@Table(name = "user_information")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long user_id;
    private String address;
    private String city;
    private String state;
    private String zip;
    private String landmark; // optional

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUser_id() { return user_id; }
    public void setUser_id(Long user_id) { this.user_id = user_id; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getZip() { return zip; }
    public void setZip(String zip) { this.zip = zip; }

    public String getLandmark() { return landmark; }
    public void setLandmark(String landmark) { this.landmark = landmark; }

    @Override
    public String toString() {
        return "User{id=" + id + ", user_id=" + user_id + ", address='" + address + "', city='" + city + "', state='" + state + "', zip='" + zip + "', landmark='" + landmark + "'}";
    }
}
