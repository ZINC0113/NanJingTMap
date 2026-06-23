package com.nanjing.tourism.repository;

import com.nanjing.tourism.entity.Contact;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ContactRepository extends JpaRepository<Contact, Long> {

    @Query("SELECT c FROM Contact c JOIN FETCH c.user JOIN FETCH c.contact WHERE c.user.id = :userId OR c.contact.id = :userId")
    List<Contact> findAllByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(c) > 0 FROM Contact c WHERE " +
           "(c.user.id = :a AND c.contact.id = :b) OR (c.user.id = :b AND c.contact.id = :a)")
    boolean existsBetween(@Param("a") Long userA, @Param("b") Long userB);

    @Query("SELECT c FROM Contact c JOIN FETCH c.user JOIN FETCH c.contact WHERE " +
           "(c.user.id = :a AND c.contact.id = :b) OR (c.user.id = :b AND c.contact.id = :a)")
    Optional<Contact> findBetween(@Param("a") Long userA, @Param("b") Long userB);
}
