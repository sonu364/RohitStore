
package com.Rohit.webapp.controller;

import com.Rohit.webapp.model.Product;
import com.Rohit.webapp.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ProductController {

    @Autowired
    ProductService service;

    @GetMapping("/products")
    public List<Product> getProducts() {
        return service.getProduct();
    }

    @GetMapping("/products/{prodID}")
    public Product getProductById(@PathVariable int prodID) {
        return service.getProductById(prodID);
    }

    @PostMapping("/products")
    public void addProduct(@RequestBody Product prod) {
        service.addProduct(prod);
    }

    @PutMapping("/products")
    public void updateProduct(@RequestBody Product prod) {
        service.updateProduct(prod);
    }

    @DeleteMapping("/products/{prodId}")
    public void delete(@PathVariable int prodId) {
        service.delete(prodId);
    }
}
