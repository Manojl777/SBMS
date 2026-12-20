
class SegmentTree {
    constructor(size = 15) {
        this.size = size;
        this.tree = new Array(4 * size).fill(0);
        this.maxTree = new Array(4 * size).fill(0);
    }

    // Update occupancy for a particular slot
    update(index, value) {
        if (index < 0 || index >= this.size) {
            throw new Error("Invalid time slot");
        }

        this.updateNode(1, 0, this.size - 1, index, value);
    }

    updateNode(node, start, end, index, value) {
        if (start === end) {
            this.tree[node] += value;
            this.maxTree[node] = this.tree[node];
            return;
        }

        let mid = Math.floor((start + end) / 2);

        if (index <= mid) {
            this.updateNode(
                2 * node, start, mid, index, value
            );
        } else {
            this.updateNode(
                2 * node + 1, mid + 1, end, index, value
            );
        }

        this.tree[node] =
            this.tree[2 * node] +
            this.tree[2 * node + 1];

        this.maxTree[node] = Math.max(
            this.maxTree[2 * node],
            this.maxTree[2 * node + 1]
        );
    }

    // Update all slots covered by a booking
    updateBooking(start, end, value = 1) {
        if (
            start < 540 || end > 990 ||
            start >= end ||
            start % 30 !== 0 || end % 30 !== 0
        ) {
            throw new Error("Invalid booking time");
        }

        let startSlot = (start - 540) / 30;
        let endSlot = (end - 540) / 30;

        for (let i = startSlot; i < endSlot; i++) {
            this.update(i, value);
        }
    }

    // Query total occupancy over a range
    query(left, right) {
        return this.queryNode(
            1, 0, this.size - 1, left, right
        );
    }

    queryNode(node, start, end, left, right) {
        if (right < start || left > end) {
            return 0;
        }

        if (left <= start && end <= right) {
            return this.tree[node];
        }

        let mid = Math.floor((start + end) / 2);

        return this.queryNode(
            2 * node, start, mid, left, right
        ) + this.queryNode(
            2 * node + 1, mid + 1, end, left, right
        );
    }

    // Get occupied rooms at a particular time
    getOccupancy(time) {
        if (time < 540 || time >= 990) {
            throw new Error("Outside operating hours");
        }

        let slot = Math.floor((time - 540) / 30);
        return this.query(slot, slot);
    }

    // Get available rooms at a particular time
    getAvailableRooms(time) {
        return 5 - this.getOccupancy(time);
    }

    // Get maximum occupancy for the day
    getMaxOccupancy() {
        return this.maxTree[1];
    }
}
