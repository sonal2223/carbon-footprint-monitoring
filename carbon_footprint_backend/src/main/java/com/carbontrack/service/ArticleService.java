package com.carbontrack.service;
import com.carbontrack.entity.Admin;
import com.carbontrack.exception.BadRequestException;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.dto.ArticleRequest;
import com.carbontrack.dto.ArticleResponse;
import com.carbontrack.entity.Article;
import com.carbontrack.entity.ArticleStatus;
import com.carbontrack.repository.ArticleRepository;
import com.carbontrack.repository.AdminRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;
@Service public class ArticleService {
 private final ArticleRepository repo; private final AdminRepository adminRepo;
 public ArticleService(ArticleRepository repo,AdminRepository adminRepo){this.repo=repo;this.adminRepo=adminRepo;}
 @Transactional(readOnly=true) public List<ArticleResponse> published(){return repo.findByStatusOrderByPublishedAtDesc(ArticleStatus.PUBLISHED).stream().map(ArticleResponse::from).toList();}
 @Transactional(readOnly=true) public ArticleResponse publishedBySlug(String slug){return ArticleResponse.from(repo.findBySlugAndStatus(slug,ArticleStatus.PUBLISHED).orElseThrow(()->new ResourceNotFoundException("Article not found.")));}
 @Transactional(readOnly=true) public List<ArticleResponse> adminAll(){return repo.findAllByOrderByUpdatedAtDescCreatedAtDesc().stream().map(ArticleResponse::from).toList();}
 @Transactional(readOnly=true) public ArticleResponse adminGet(Long id){return ArticleResponse.from(find(id));}
 @Transactional public ArticleResponse create(ArticleRequest req,String username){Admin admin=adminRepo.findByUsername(username).orElseThrow(()->new ResourceNotFoundException("Admin not found."));Article a=new Article();apply(a,req);a.setAuthor(admin);return ArticleResponse.from(repo.save(a));}
 @Transactional public ArticleResponse update(Long id,ArticleRequest req){Article a=find(id);apply(a,req);return ArticleResponse.from(repo.save(a));}
 @Transactional public ArticleResponse publish(Long id){Article a=find(id);a.setStatus(ArticleStatus.PUBLISHED);a.setPublishedAt(LocalDateTime.now());return ArticleResponse.from(repo.save(a));}
 @Transactional public ArticleResponse archive(Long id){Article a=find(id);a.setStatus(ArticleStatus.ARCHIVED);return ArticleResponse.from(repo.save(a));}
 @Transactional public void delete(Long id){repo.delete(find(id));}
 private Article find(Long id){return repo.findById(id).orElseThrow(()->new ResourceNotFoundException("Article not found."));}
 private void apply(Article a,ArticleRequest req){String slug=(req.slug()==null||req.slug().isBlank())?slugify(req.title()):slugify(req.slug());if(repo.existsBySlugAndIdNot(slug,a.getId()==null?-1L:a.getId()))throw new BadRequestException("Article slug already exists.");a.setTitle(req.title().trim());a.setSlug(slug);a.setSummary(req.summary()==null?null:req.summary().trim());a.setContent(req.content());a.setCoverImage(blank(req.coverImage()));a.setCategory(blank(req.category()));if(a.getStatus()==null)a.setStatus(ArticleStatus.DRAFT);}
 private String blank(String s){return s==null||s.isBlank()?null:s.trim();}
 private String slugify(String s){String n=Normalizer.normalize(s.trim().toLowerCase(Locale.ROOT),Normalizer.Form.NFD).replaceAll("\\p{M}","");return Pattern.compile("[^a-z0-9]+",Pattern.CASE_INSENSITIVE).matcher(n).replaceAll("-").replaceAll("^-|-$","");}
}
