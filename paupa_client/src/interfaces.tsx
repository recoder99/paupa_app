export interface User {
    username: string,
    password: string,
}

export interface PersonalInformation {
    first_name: string,
    last_name: string,
    phone_number: string
}

export interface Request {
    payload : any,
    csrf_token: string
}

export interface UserInfo {
    personal_info : PersonalInformation
    role : string
}

export interface ImageMetadata {
    name: string,
    size: number,
    img_type: string,
}

export interface Lease {
    id: number,
    name: string,
    price : number,
    location: MapLocation,
    description: string,
}

export interface LeaseQuery {
    lease: Lease,
    img_url: string[]
}

export interface LeaseRequest {
    leases_id: number,
    lease_start: string,
    request_message : string
}

export interface UserLeaseRequest {
    id: number,
    user_uuid: string,
    leases_id: number,
    lease_start: Date,
    request_message: string,
    status_id: number
}

export interface UserInfoLimited {
    user_uuid : string,
    username: string,
    first_name: string,
    last_name: string,
}

export interface RespondLeaseRequest {
    user_lease_request_id : number,
    is_accept : boolean,
}

export interface RespondPaymentRequest {
    payment_id : number,
    is_accept : boolean,
}

export interface LeaseBalance {
    user_lease_id: number,
    next_billing_date: string,
    amount: number
}

export interface PaymentRequest {
    payment_id : number,
    user_lease_id: string,
    payment_method: string,
    amount : number,
    ref_no : string,
    proof_of_payment: string[]
}

export interface PaymentRequestItem {
    user_uuid: string,
    payment_request: PaymentRequest,
    status: string
}

export interface PaymentMethod {
    id: number,
    name: string
}

export interface PresignResponse {
    path: string,
    presign_url: string
}

export interface UserLease {
    uuid: string,
    lease_id: number,
    name: string
}

export interface MapLocation {
    lat: number,
    lng: number,
}