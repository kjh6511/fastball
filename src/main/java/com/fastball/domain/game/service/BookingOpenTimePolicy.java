package com.fastball.domain.game.service;

import java.time.LocalDateTime;
import java.time.LocalTime;

public final class BookingOpenTimePolicy {

    private BookingOpenTimePolicy() {}

    public static LocalDateTime defaultOpenAt(LocalDateTime gameDateTime) {
        return gameDateTime
                .minusDays(7)
                .with(LocalTime.of(14, 0));
    }
}
