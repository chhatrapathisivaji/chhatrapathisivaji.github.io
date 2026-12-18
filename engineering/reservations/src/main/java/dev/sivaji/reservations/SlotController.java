package dev.sivaji.reservations;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/slots/1")
class SlotController {
    private final SlotService slots;

    SlotController(SlotService slots) {
        this.slots = slots;
    }

    record Availability(boolean available) {}

    @GetMapping
    Availability availability() {
        return new Availability(slots.available());
    }

    @PostMapping("/reservations")
    ResponseEntity<SlotService.Result> reserve(@RequestBody SlotService.Booking request) {
        var result = slots.reserve(request);
        var status = switch (result) {
            case CREATED -> HttpStatus.CREATED;
            case REPLAY -> HttpStatus.OK;
            case CONFLICT -> HttpStatus.CONFLICT;
            case INVALID -> HttpStatus.BAD_REQUEST;
        };
        return ResponseEntity.status(status).body(result);
    }
}
