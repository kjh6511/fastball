package com.fastball.domain.admin.member.controller;

import com.fastball.domain.admin.member.dto.AdminMemberSearchRequest;
import com.fastball.domain.member.dto.response.MemberResponse;
import com.fastball.domain.member.service.MemberService;
import com.fastball.global.common.dto.response.ApiResponse;
import com.fastball.global.common.dto.response.CommonPageResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Admin Member", description = "관리자 회원 관리 API")
@RestController
@RequestMapping("/admin/members")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminMemberController {

    private final MemberService memberService;

    @GetMapping
    public ResponseEntity<ApiResponse<CommonPageResponse<MemberResponse>>> searchMembers(
            @ModelAttribute AdminMemberSearchRequest condition
    ) {
        return ResponseEntity.ok(ApiResponse.success(memberService.searchMember(condition)));
    }
}
