package com.carbontrack.dto;
import com.carbontrack.entity.Faq;
public record FaqResponse(Long id,String question,String answer,String category,String userType){public static FaqResponse from(Faq f){return new FaqResponse(f.getId(),f.getQuestion(),f.getAnswer(),f.getCategory().name(),f.getUserType().name());}}
