package com.carbontrack.service;
import com.carbontrack.entity.ActivityType;
import com.carbontrack.entity.Category;
import com.carbontrack.exception.BadRequestException;
import com.carbontrack.exception.ResourceNotFoundException;
import com.carbontrack.dto.EmissionLimitRequest;
import com.carbontrack.dto.EmissionLimitResponse;
import com.carbontrack.entity.EmissionLimit;
import com.carbontrack.repository.EmissionLimitRepository;
import com.carbontrack.repository.ActivityTypeRepository;
import com.carbontrack.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service public class EmissionLimitService {
 private final EmissionLimitRepository repo; private final CategoryRepository categoryRepo; private final ActivityTypeRepository typeRepo;
 public EmissionLimitService(EmissionLimitRepository repo,CategoryRepository categoryRepo,ActivityTypeRepository typeRepo){this.repo=repo;this.categoryRepo=categoryRepo;this.typeRepo=typeRepo;}
 @Transactional(readOnly=true) public List<EmissionLimitResponse> getAll(){return repo.findAllByOrderByIdDesc().stream().map(EmissionLimitResponse::from).toList();}
 @Transactional public EmissionLimitResponse create(EmissionLimitRequest req){return save(new EmissionLimit(),req);}
 @Transactional public EmissionLimitResponse update(Long id,EmissionLimitRequest req){return save(repo.findById(id).orElseThrow(()->new ResourceNotFoundException("Emission limit not found.")),req);}
 @Transactional public void delete(Long id){if(!repo.existsById(id))throw new ResourceNotFoundException("Emission limit not found.");repo.deleteById(id);}
 private EmissionLimitResponse save(EmissionLimit e,EmissionLimitRequest req){
   if((req.categoryId()==null)==(req.activityTypeId()==null)) throw new BadRequestException("Select either a category or an activity type for the limit.");
   if(req.monthlyLimit()==null||req.monthlyLimit().signum()<=0)throw new BadRequestException("Monthly limit must be greater than zero.");
   if(req.categoryId()!=null){Category c=categoryRepo.findById(req.categoryId()).orElseThrow(()->new ResourceNotFoundException("Category not found."));e.setCategory(c);e.setActivityType(null);}
   else {ActivityType t=typeRepo.findById(req.activityTypeId()).orElseThrow(()->new ResourceNotFoundException("Activity type not found."));e.setActivityType(t);e.setCategory(t.getCategory());}
   e.setMonthlyLimit(req.monthlyLimit());if(req.active()!=null)e.setActive(req.active());return EmissionLimitResponse.from(repo.save(e));
 }
}
