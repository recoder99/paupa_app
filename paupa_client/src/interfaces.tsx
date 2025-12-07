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
    role : String
}

export interface ImageMetadata {
    name: String,
    size: number,
    img_type: String,
}

export interface Lease {
    id: number,
    name: String,
    price : number,
    description: String,
}

export interface LeaseQuery {
    lease: Lease,
    img_url: String[]
}

export interface LeaseRequest {
    leases_id: number,
    lease_start: String,
    request_message : String
}

export interface UserLeaseRequest {
    id: number,
    user_uuid: String,
    leases_id: number,
    lease_start: Date,
    request_message: String,
    status_id: number
}

export interface UserInfoLimited {
    user_uuid : String,
    username: String,
    first_name: String,
    last_name: String,
}

export interface RespondLeaseRequest {
    user_lease_request_id : number,
    is_accept : boolean,
}

export interface LeaseBalance {
    user_lease_id: number,
    next_billing_date: String,
    amount: number
}

export interface PaymentRequest {
    user_lease_id: number,
    payment_method: number,
    amount : number,
    ref_no : String,
    proof_of_payment: String[]
}

export interface PaymentMethod {
    id: number,
    name: String
}

export interface PresignResponse {
    path: String,
    presign_url: String
}

export interface UserLease {
    id: number,
    lease_id: number,
    name: String
}