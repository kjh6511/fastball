package com.fastball.domain.booking.dto.response;

import com.fastball.domain.booking.entity.Booking;
import com.fastball.domain.booking.entity.BookingSeat;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class BookingAggregate {
    private Booking booking;
    private List<BookingSeat> bookingSeats;
    private int totalPrice;
}

