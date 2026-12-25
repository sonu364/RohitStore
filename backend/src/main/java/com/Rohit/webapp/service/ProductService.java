package com.Rohit.webapp.service;

import java.util.List;

import com.Rohit.webapp.Repository.ProductRepo;
import com.Rohit.webapp.model.Product;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProductService {

    @Autowired
    ProductRepo repo;

    public List<Product> getProduct() {
        return repo.findAll();
    }

    public Product getProductById(int prodID) {
        return repo.findById(prodID)
                .orElse(null);
    }

    public void addProduct(Product prod) {
        repo.save(prod);
    }

    public void updateProduct(Product prod) {
        repo.save(prod);
    }

    public void delete(int prodId) {
        repo.deleteById(prodId);
    }
}
