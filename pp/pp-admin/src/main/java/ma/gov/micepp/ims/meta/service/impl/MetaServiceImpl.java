package ma.gov.micepp.ims.meta.service.impl;

import java.util.List;
import ma.gov.micepp.ims.auth.dto.UserDto;
import ma.gov.micepp.ims.auth.mapper.AuthUserMapper;
import ma.gov.micepp.ims.common.security.SecurityUtils;
import ma.gov.micepp.ims.department.repository.DepartmentRepository;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.meta.dto.MetaDepartmentResponse;
import ma.gov.micepp.ims.meta.mapper.MetaDepartmentMapper;
import ma.gov.micepp.ims.meta.service.MetaService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MetaServiceImpl implements MetaService {

    private final DepartmentRepository departmentRepository;
    private final MetaDepartmentMapper metaDepartmentMapper;
    private final AuthUserMapper authUserMapper;
    private final SecurityUtils securityUtils;

    public MetaServiceImpl(
            DepartmentRepository departmentRepository,
            MetaDepartmentMapper metaDepartmentMapper,
            AuthUserMapper authUserMapper,
            SecurityUtils securityUtils) {
        this.departmentRepository = departmentRepository;
        this.metaDepartmentMapper = metaDepartmentMapper;
        this.authUserMapper = authUserMapper;
        this.securityUtils = securityUtils;
    }

    @Override
    @Transactional(readOnly = true)
    public List<MetaDepartmentResponse> listDepartments() {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        return departmentRepository.findByArchivedFalseOrderByNameAsc().stream()
                .map(metaDepartmentMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto currentUserProfile() {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        return authUserMapper.toDto(actor);
    }
}
