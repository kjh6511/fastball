package com.fastball.domain.ticket.entity;

import static com.querydsl.core.types.PathMetadataFactory.*;

import com.querydsl.core.types.dsl.*;

import com.querydsl.core.types.PathMetadata;
import javax.annotation.processing.Generated;
import com.querydsl.core.types.Path;
import com.querydsl.core.types.dsl.PathInits;


/**
 * QTicket is a Querydsl query type for Ticket
 */
@Generated("com.querydsl.codegen.DefaultEntitySerializer")
public class QTicket extends EntityPathBase<Ticket> {

    private static final long serialVersionUID = -584877991L;

    private static final PathInits INITS = PathInits.DIRECT2;

    public static final QTicket ticket = new QTicket("ticket");

    public final com.fastball.global.common.entity.QBaseEntity _super = new com.fastball.global.common.entity.QBaseEntity(this);

    public final com.fastball.domain.booking.entity.QBooking booking;

    //inherited
    public final DateTimePath<java.time.LocalDateTime> createdAt = _super.createdAt;

    public final com.fastball.domain.booking.entity.QGameSeat gameSeat;

    public final NumberPath<Long> id = createNumber("id", Long.class);

    public final EnumPath<com.fastball.domain.ticket.entity.enums.TicketStatus> status = createEnum("status", com.fastball.domain.ticket.entity.enums.TicketStatus.class);

    public final StringPath ticketNumber = createString("ticketNumber");

    //inherited
    public final DateTimePath<java.time.LocalDateTime> updatedAt = _super.updatedAt;

    public QTicket(String variable) {
        this(Ticket.class, forVariable(variable), INITS);
    }

    public QTicket(Path<? extends Ticket> path) {
        this(path.getType(), path.getMetadata(), PathInits.getFor(path.getMetadata(), INITS));
    }

    public QTicket(PathMetadata metadata) {
        this(metadata, PathInits.getFor(metadata, INITS));
    }

    public QTicket(PathMetadata metadata, PathInits inits) {
        this(Ticket.class, metadata, inits);
    }

    public QTicket(Class<? extends Ticket> type, PathMetadata metadata, PathInits inits) {
        super(type, metadata, inits);
        this.booking = inits.isInitialized("booking") ? new com.fastball.domain.booking.entity.QBooking(forProperty("booking"), inits.get("booking")) : null;
        this.gameSeat = inits.isInitialized("gameSeat") ? new com.fastball.domain.booking.entity.QGameSeat(forProperty("gameSeat"), inits.get("gameSeat")) : null;
    }

}

