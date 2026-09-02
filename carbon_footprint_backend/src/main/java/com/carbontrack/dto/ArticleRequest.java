package com.carbontrack.dto;
import jakarta.validation.constraints.NotBlank;
public record ArticleRequest(@NotBlank String title,String slug,String summary,@NotBlank String content,String coverImage,String category) {}
