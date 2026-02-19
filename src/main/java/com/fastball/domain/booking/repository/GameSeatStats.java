package com.fastball.domain.booking.repository;

public interface GameSeatStats {
    Long getGameId();
    Long getTotalSeats();
    Long getSoldSeats();
    Long getAvailableSeats();

    static GameSeatStats empty(Long gameId) {
        return new GameSeatStats() {
            public Long getGameId() { return gameId; }
            public Long getTotalSeats() { return 0L; }
            public Long getSoldSeats() { return 0L; }
            public Long getAvailableSeats() { return 0L; }
        };
    }

    static GameSeatStats empty() {
        return empty(null);
    }
}


