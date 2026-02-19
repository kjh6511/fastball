package com.fastball.domain.ticket.repository;

import com.fastball.domain.admin.ticket.dto.AdminTicketSearchRequest;
import com.fastball.domain.ticket.dto.request.MyTicketSearchRequest;
import com.fastball.domain.ticket.entity.Ticket;
import org.springframework.data.domain.Page;

public interface TicketRepositoryCustom {
    Page<Ticket> searchMyTickets(Long memberId, MyTicketSearchRequest condition);
    Page<Ticket> searchAdminTickets(AdminTicketSearchRequest condition);
}
