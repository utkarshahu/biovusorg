package com.biovus.biovus.Services;


import com.biovus.biovus.Entity.ClientEntity;
import com.biovus.biovus.Repository.ClientRepo;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ClientService {

    @Autowired
    private  ClientRepo clientRepo;

    // create
    public ClientEntity createClient(ClientEntity clientEntity){
        return clientRepo.save(clientEntity);
    }

    // get all clients
    public List<ClientEntity> getAllClients(){
        return clientRepo.findAll();
    }

    // get by id
    public ClientEntity getClientById(Long id){
        if(!clientRepo.existsById(id)){
            throw new RuntimeException("Client not found with id: " + id);
        }
        return clientRepo.findById(id).orElse(null);
    }

    // update client
    public ClientEntity updateClient(Long id, ClientEntity clientEntity){
        ClientEntity existingClient = clientRepo.findById(id).orElseThrow(() -> new RuntimeException("Client not found with id: " + id));
        existingClient.setName(clientEntity.getName());
        existingClient.setEmail(clientEntity.getEmail());
        existingClient.setPhone(clientEntity.getPhone());
        existingClient.setMessage(clientEntity.getMessage());
        existingClient.setCompanyName(clientEntity.getCompanyName());
        existingClient.setSubject(clientEntity.getSubject());

        return clientRepo.save(existingClient);

    }

    // delete client by id
    public String deleteClient(Long id){
        if(!clientRepo.existsById(id)){
            throw new RuntimeException("Client not found with id: " + id);
        }
        clientRepo.deleteById(id);
        return "Client deleted successfully";
    }

    // delete all clients
    public String deleteAllClients(){
        clientRepo.deleteAll();
        return "All clients deleted successfully";
    }








}
