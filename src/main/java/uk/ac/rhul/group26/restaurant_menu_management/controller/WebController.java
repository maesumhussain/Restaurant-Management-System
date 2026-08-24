package uk.ac.rhul.group26.restaurant_menu_management.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class WebController {
    
    
    @GetMapping("/")
    public String index(){
        return "redirect:/pages/landing/landing.html";
    }

    @GetMapping("/home")
    public String home(){
        return "redirect:/pages/landing/landing.html";
    }
}
