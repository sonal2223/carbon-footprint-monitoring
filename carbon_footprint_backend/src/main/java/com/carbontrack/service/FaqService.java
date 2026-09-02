package com.carbontrack.service;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.dto.FaqResponse;
import com.carbontrack.entity.FaqUserType;
import com.carbontrack.repository.FaqRepository;
import org.springframework.stereotype.Service;
import java.util.List;
@Service public class FaqService {private final FaqRepository repo;public FaqService(FaqRepository repo){this.repo=repo;}public List<FaqResponse> publicFaqs(){return repo.findByUserTypeAndActiveTrueOrderByDisplayOrderAscIdAsc(FaqUserType.PUBLIC).stream().map(FaqResponse::from).toList();}public List<FaqResponse> userFaqs(){return repo.findByUserTypeAndActiveTrueOrderByDisplayOrderAscIdAsc(FaqUserType.USER).stream().map(FaqResponse::from).toList();}public List<FaqResponse> adminFaqs(){return repo.findByUserTypeAndActiveTrueOrderByDisplayOrderAscIdAsc(FaqUserType.ADMIN).stream().map(FaqResponse::from).toList();}public FaqResponse get(Long id){return repo.findById(id).filter(com.carbontrack.entity.Faq::isActive).map(FaqResponse::from).orElseThrow(()->new ResourceNotFoundException("FAQ not found."));}}
