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
    size: Number,
    img_type: String,
}

export interface Lease {
    id: Number,
    name: String,
    price : number,
    description: String,
}

export interface LeaseQuery {
    lease: Lease,
    img_url: String[]
}

export interface LeaseRequest {
    leases_id: Number,
    lease_start: String,
    request_message : String
}