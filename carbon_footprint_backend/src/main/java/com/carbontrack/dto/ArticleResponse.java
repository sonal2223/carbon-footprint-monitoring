package com.carbontrack.dto;
import com.carbontrack.entity.Article;
public record ArticleResponse(Long id,String title,String slug,String summary,String content,String coverImage,String category,String author,String status,String publishedAt,String createdAt,String updatedAt){
 public static ArticleResponse from(Article a){return new ArticleResponse(a.getId(),a.getTitle(),a.getSlug(),a.getSummary(),a.getContent(),a.getCoverImage(),a.getCategory(),a.getAuthor()==null?null:a.getAuthor().getUsername(),a.getStatus().name(),a.getPublishedAt()==null?null:a.getPublishedAt().toString(),a.getCreatedAt()==null?null:a.getCreatedAt().toString(),a.getUpdatedAt()==null?null:a.getUpdatedAt().toString());}
}
