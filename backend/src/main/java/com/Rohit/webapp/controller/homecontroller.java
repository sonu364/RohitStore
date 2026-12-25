package com.Rohit.webapp.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class homecontroller {
    @RequestMapping("")
    public String greet() {
        return "hello boy";
    }

    @RequestMapping("/about")
    public String about() {
        return "hello dev";
    }
}