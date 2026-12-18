package dev.sivaji.reservations;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.stream.IntStream;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class SlotTests {
    @Autowired MockMvc api;
    private static final String URL = "/slots/1/reservations";

    private void book(String body, int code, String expected) throws Exception {
        api.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(body))
           .andExpect(status().is(code)).andExpect(jsonPath("$").value(expected));
    }

    @Test void checksAvailabilityAndRetryIdentity() throws Exception {
        api.perform(get("/slots/1")).andExpect(jsonPath("$.available").value(true));
        var request = "{\"customer\":\"sam\",\"requestId\":\"r1\"}";
        book(request, 201, "CREATED");
        book(request, 200, "REPLAY");
        book(request.replace("sam", "jo"), 409, "CONFLICT");
        book(request.replace("r1", "r2"), 409, "CONFLICT");
        api.perform(get("/slots/1")).andExpect(jsonPath("$.available").value(false));
    }

    @ParameterizedTest
    @ValueSource(strings = {"", " ", "a/b", "123456789012345678901234567890123"})
    void rejectsInvalidKeysWithoutClaimingTheSlot(String key) {
        var service = new SlotService();
        assertEquals(SlotService.Result.INVALID, service.reserve(new SlotService.Booking("sam", key)));
        assertTrue(service.available());
    }

    @Test void rejectsBadInputsAtTheApi() throws Exception {
        book("{}", 400, "INVALID");
        book("{\"requestId\":\"a\"}", 400, "INVALID");
        api.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content("{"))
           .andExpect(status().isBadRequest());
    }

    @Test void simultaneousBookingsHaveExactlyOneWinner() throws Exception {
        var service = new SlotService();
        var start = new CountDownLatch(1);
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            var results = IntStream.range(0, 32).mapToObj(i -> pool.submit(() -> {
                start.await();
                return service.reserve(new SlotService.Booking("u" + i, "r" + i));
            })).toList();
            start.countDown();
            int accepted = 0;
            for (var future : results) {
                var result = future.get();
                if (result == SlotService.Result.CREATED) accepted++;
                else assertEquals(SlotService.Result.CONFLICT, result);
            }
            assertEquals(1, accepted);
            assertFalse(service.available());
        }
    }
}
