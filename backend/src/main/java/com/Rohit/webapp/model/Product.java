package com.Rohit.webapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

import java.util.Objects;

@Entity
public class Product {

    @Id
    private int prodId;

    private String name;
    private int price;

    public Product() {
    }

    public Product(int prodId, String name, int price) {
        this.prodId = prodId;
        this.name = name;
        this.price = price;
    }

    public int getProdId() {
        return prodId;
    }

    public void setProdId(int prodId) {
        this.prodId = prodId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getPrice() {
        return price;
    }

    public void setPrice(int price) {
        this.price = price;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Product product)) return false;
        return prodId == product.prodId && price == product.price && Objects.equals(name, product.name);
    }

    @Override
    public int hashCode() {
        return Objects.hash(prodId, name, price);
    }

    @Override
    public String toString() {
        return "Product{prodId=" + prodId + ", name='" + name + "', price=" + price + '}';
    }
}
