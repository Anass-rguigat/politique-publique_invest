package ma.gov.micepp.ims.role.service.impl;

import java.util.List;
import ma.gov.micepp.ims.common.security.SecurityUtils;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.role.dto.RoleResponse;
import ma.gov.micepp.ims.role.mapper.RoleMapper;
import ma.gov.micepp.ims.role.repository.RoleRepository;
import ma.gov.micepp.ims.role.service.RoleService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;
    private final RoleMapper roleMapper;
    private final SecurityUtils securityUtils;

    public RoleServiceImpl(RoleRepository roleRepository, RoleMapper roleMapper, SecurityUtils securityUtils) {
        this.roleRepository = roleRepository;
        this.roleMapper = roleMapper;
        this.securityUtils = securityUtils;
    }

    @Override
    @Transactional(readOnly = true)
    public List<RoleResponse> listRoles() {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        return roleRepository.findAllByOrderByIdAsc().stream().map(roleMapper::toResponse).toList();
    }
}
