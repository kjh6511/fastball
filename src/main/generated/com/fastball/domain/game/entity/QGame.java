package com.fastball.domain.game.entity;

import static com.querydsl.core.types.PathMetadataFactory.*;

import com.querydsl.core.types.dsl.*;

import com.querydsl.core.types.PathMetadata;
import javax.annotation.processing.Generated;
import com.querydsl.core.types.Path;
import com.querydsl.core.types.dsl.PathInits;


/**
 * QGame is a Querydsl query type for Game
 */
@Generated("com.querydsl.codegen.DefaultEntitySerializer")
public class QGame extends EntityPathBase<Game> {

    private static final long serialVersionUID = -1604257435L;

    private static final PathInits INITS = PathInits.DIRECT2;

    public static final QGame game = new QGame("game");

    public final com.fastball.global.common.entity.QBaseEntity _super = new com.fastball.global.common.entity.QBaseEntity(this);

    public final com.fastball.domain.team.entity.QTeam awayTeam;

    public final DateTimePath<java.time.LocalDateTime> bookingOpenAt = createDateTime("bookingOpenAt", java.time.LocalDateTime.class);

    //inherited
    public final DateTimePath<java.time.LocalDateTime> createdAt = _super.createdAt;

    public final DateTimePath<java.time.LocalDateTime> gameDateTime = createDateTime("gameDateTime", java.time.LocalDateTime.class);

    public final com.fastball.domain.team.entity.QTeam homeTeam;

    public final NumberPath<Long> id = createNumber("id", Long.class);

    public final com.fastball.domain.stadium.entity.QStadium stadium;

    public final EnumPath<com.fastball.domain.game.entity.enums.GameStatus> status = createEnum("status", com.fastball.domain.game.entity.enums.GameStatus.class);

    //inherited
    public final DateTimePath<java.time.LocalDateTime> updatedAt = _super.updatedAt;

    public QGame(String variable) {
        this(Game.class, forVariable(variable), INITS);
    }

    public QGame(Path<? extends Game> path) {
        this(path.getType(), path.getMetadata(), PathInits.getFor(path.getMetadata(), INITS));
    }

    public QGame(PathMetadata metadata) {
        this(metadata, PathInits.getFor(metadata, INITS));
    }

    public QGame(PathMetadata metadata, PathInits inits) {
        this(Game.class, metadata, inits);
    }

    public QGame(Class<? extends Game> type, PathMetadata metadata, PathInits inits) {
        super(type, metadata, inits);
        this.awayTeam = inits.isInitialized("awayTeam") ? new com.fastball.domain.team.entity.QTeam(forProperty("awayTeam"), inits.get("awayTeam")) : null;
        this.homeTeam = inits.isInitialized("homeTeam") ? new com.fastball.domain.team.entity.QTeam(forProperty("homeTeam"), inits.get("homeTeam")) : null;
        this.stadium = inits.isInitialized("stadium") ? new com.fastball.domain.stadium.entity.QStadium(forProperty("stadium")) : null;
    }

}

