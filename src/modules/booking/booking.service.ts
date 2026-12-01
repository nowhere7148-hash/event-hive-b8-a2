import type {CreateBookingInput} from "./booking.schema";
import {bookingRepository} from "./booking.repository";

export const bookingService = {
  async createBooking(data: CreateBookingInput, userId: string) {
    const booking = await bookingRepository.createBooking()
  }
}