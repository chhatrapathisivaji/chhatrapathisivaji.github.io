package dev.sivaji.reservations;

import org.springframework.stereotype.Service;

@Service
class SlotService {
    record Booking(String customer, String requestId) {}
    enum Result { CREATED, REPLAY, CONFLICT, INVALID }

    private Booking owner;

    // One critical section for the check and write. This demo runs in one JVM.
    synchronized Result reserve(Booking request) {
        if (!valid(request.customer()) || !valid(request.requestId())) {
            return Result.INVALID;
        }
        if (owner == null) {
            owner = request;
            return Result.CREATED;
        }
        return owner.equals(request) ? Result.REPLAY : Result.CONFLICT;
    }

    synchronized boolean available() {
        return owner == null;
    }

    private boolean valid(String value) {
        return value != null && value.matches("[A-Za-z0-9_-]{1,32}");
    }
}
