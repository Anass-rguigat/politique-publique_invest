package ma.gov.micepp.ims.department.service.impl;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.audit.service.AuditService;
import ma.gov.micepp.ims.common.exception.NotFoundException;
import ma.gov.micepp.ims.common.exception.ValidationException;
import ma.gov.micepp.ims.common.security.SecurityUtils;
import ma.gov.micepp.ims.common.util.MinistryAbbrUtil;
import ma.gov.micepp.ims.department.dto.DepartmentCreateRequest;
import ma.gov.micepp.ims.department.dto.DepartmentResponse;
import ma.gov.micepp.ims.department.dto.DepartmentUpdateRequest;
import ma.gov.micepp.ims.department.mapper.DepartmentMapper;
import ma.gov.micepp.ims.department.repository.DepartmentRepository;
import ma.gov.micepp.ims.department.service.DepartmentService;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.user.support.IamReplicaSync;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final DepartmentMapper departmentMapper;
    private final SecurityUtils securityUtils;
    private final AuditService auditService;
    private final IamReplicaSync iamReplicaSync;

    public DepartmentServiceImpl(
            DepartmentRepository departmentRepository,
            DepartmentMapper departmentMapper,
            SecurityUtils securityUtils,
            AuditService auditService,
            IamReplicaSync iamReplicaSync) {
        this.departmentRepository = departmentRepository;
        this.departmentMapper = departmentMapper;
        this.securityUtils = securityUtils;
        this.auditService = auditService;
        this.iamReplicaSync = iamReplicaSync;
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentResponse> listDepartments(boolean onlyArchived, boolean includeArchived) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        List<Department> rows;
        if (onlyArchived) {
            rows = departmentRepository.findByArchivedTrueOrderByNameAsc();
        } else if (includeArchived) {
            rows = departmentRepository.findAllByOrderByNameAsc();
        } else {
            rows = departmentRepository.findByArchivedFalseOrderByNameAsc();
        }
        return rows.stream().map(departmentMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public DepartmentResponse getDepartment(Integer departmentId) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        Department department = departmentRepository
                .findById(departmentId)
                .orElseThrow(() -> new NotFoundException("Department not found"));
        return departmentMapper.toResponse(department);
    }

    @Override
    @Transactional
    public DepartmentResponse createDepartment(DepartmentCreateRequest request) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        String name = request.getName().strip();
        String abbr = request.getAbbr() == null || request.getAbbr().isBlank()
                ? MinistryAbbrUtil.ministryAbbr(name)
                : request.getAbbr().strip();
        Department department = new Department();
        department.setName(name);
        department.setAbbr(abbr.length() > 16 ? abbr.substring(0, 16) : abbr);
        department.setArchived(false);
        department.setArchivedAt(null);
        department = departmentRepository.save(department);
        departmentRepository.flush();
        iamReplicaSync.upsertDepartment(department);
        auditService.writeAuditLog(
                actor.getId(),
                "create",
                "department",
                String.valueOf(department.getId()),
                Map.of("name", name, "abbr", department.getAbbr()));
        return departmentMapper.toResponse(department);
    }

    @Override
    @Transactional
    public DepartmentResponse updateDepartment(Integer departmentId, DepartmentUpdateRequest request) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        Department department = departmentRepository
                .findById(departmentId)
                .orElseThrow(() -> new NotFoundException("Department not found"));

        Map<String, Object> payload = new HashMap<>();
        if (request.getName() == null && request.getAbbr() == null && request.getIsArchived() == null) {
            throw new ValidationException("Aucun champ à mettre à jour.");
        }
        if (request.getName() != null) {
            department.setName(request.getName().strip());
            payload.put("name", department.getName());
        }
        if (request.getAbbr() != null) {
            String abbr = request.getAbbr().strip();
            department.setAbbr(abbr.length() > 16 ? abbr.substring(0, 16) : abbr);
            payload.put("abbr", department.getAbbr());
        }
        if (request.getIsArchived() != null) {
            department.setArchived(request.getIsArchived());
            department.setArchivedAt(request.getIsArchived() ? Instant.now() : null);
            payload.put("is_archived", department.getArchived());
        }

        String action;
        if (Boolean.TRUE.equals(request.getIsArchived())) {
            action = "archive";
        } else if (request.getIsArchived() != null) {
            action = "restore";
        } else {
            action = "update";
        }
        auditService.writeAuditLog(
                actor.getId(), action, "department", String.valueOf(department.getId()), payload);
        departmentRepository.flush();
        iamReplicaSync.upsertDepartment(department);
        return departmentMapper.toResponse(department);
    }
}
