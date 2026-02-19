package com.fastball.domain.booking.entity;

import static com.querydsl.core.types.PathMetadataFactory.*;

import com.querydsl.core.types.dsl.*;

import com.querydsl.core.types.PathMetadata;
import javax.annotation.processing.Generated;
import com.querydsl.core.types.Path;
import com.querydsl.core.types.dsl.PathInits;


/**
 * QGameSeat is a Querydsl query type for GameSeat
 */
@Generated("com.querydsl.codegen.DefaultEntitySerializer")
public class QGameSeat extends EntityPathBase<GameSeat> {

    private static final long serialVersionUID = -1344355159L;

    private static final PathInits INITS = PathInits.DIRECT2;

    public static final QGameSeat gameSeat = new QGameSeat("gameSeat");

    public final com.fastball.global.common.entity.QBaseEntity _super = new com.fastball.global.common.entity.QBaseEntity(this);

    //inherited
    public final DateTimePath<java.time.LocalDateTime> createdAt = _super.createdAt;

    public final com.fastball.domain.game.entity.QGame game;

    public final StringPath grade = createString("grade");

    public final NumberPath<Long> holdingBookingId = createNumber("holdingBookingId", Long.class);

    public final NumberPath<Long> id = createNumber("id", Long.class);

    public final NumberPath<Integer> price = createNumber("price", Integer.class);

    public final NumberPath<Integer> seatNumber = createNumber("seatNumber", Integer.class);

    public final StringPath seatRow = createString("seatRow");

    public final EnumPath<com.fastball.domain.booking.entity.enums.SeatStatus> status = createEnum("status", com.fastball.domain.booking.entity.enums.SeatStatus.class);

    //inherited
    public final DateTimePath<java.time.LocalDateTime> updatedAt = _super.updatedAt;

    public final StringPath zone = createString("zone");

    public QGameSeat(String variable) {
        this(GameSeat.class, forVariable(variable), INITS);
    }

    public QGameSeat(Path<? extends GameSeat> path) {
        this(path.getType(), path.getMetadata(), PathInits.getFor(path.getMetadata(), INITS));
    }

    public QGameSeat(PathMetadata metadata) {
        this(metadata, PathInits.getFor(metadata, INITS));
    }

    public QGameSeat(PathMetadata metadata, PathInits inits) {
        this(GameSeat.class, metadata, inits);
    }

    public QGameSeat(Class<? extends GameSeat> type, PathMetadata metadata, PathInits inits) {
        super(type, metadata, inits);
        this.game = inits.isInitialized("game") ? new com.fastball.domain.game.entity.QGame(forProperty("game"), inits.get("game")) : null;
    }

}

